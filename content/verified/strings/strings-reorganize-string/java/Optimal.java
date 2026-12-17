import java.io.*;
import java.util.*;

public class Optimal {
    static String solve(String s) {
        int n = s.length();
        int[] counts = new int[128];
        for (int i = 0; i < n; i++) counts[s.charAt(i)]++;
        int most = 0;
        for (int c : counts) most = Math.max(most, c);
        if (n > 0 && most > (n + 1) / 2) return "";
        List<Character> letters = new ArrayList<>();
        for (char c = 0; c < 128; c++) if (counts[c] > 0) letters.add(c);
        letters.sort((x, y) -> counts[y] - counts[x]);   // most frequent first
        char[] out = new char[n];
        int idx = 0;
        for (char letter : letters) {
            for (int k = 0; k < counts[letter]; k++) {
                int position = idx < (n + 1) / 2 ? 2 * idx : 2 * (idx - (n + 1) / 2) + 1;
                out[position] = letter;
                idx++;
            }
        }
        return new String(out);
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) out.append(solve(line.split(";", -1)[0])).append('\n');
        System.out.print(out);
    }
}
