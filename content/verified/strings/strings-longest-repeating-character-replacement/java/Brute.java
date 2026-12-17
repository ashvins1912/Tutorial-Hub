import java.io.*;

public class Brute {
    static int solve(String s, int k) {
        int best = 0;
        for (int i = 0; i < s.length(); i++)
            for (int j = i; j < s.length(); j++) {
                int[] freq = new int[26];
                int most = 0;
                for (int t = i; t <= j; t++) most = Math.max(most, ++freq[s.charAt(t) - 'a']);
                int length = j - i + 1;
                if (length - most <= k) best = Math.max(best, length);
            }
        return best;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(solve(f[0], Integer.parseInt(f[1].trim()))).append('\n');
        }
        System.out.print(out);
    }
}
