import java.io.*;

public class Optimal {
    static boolean solve(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] counts = new int[26];
        for (int i = 0; i < s.length(); i++) counts[s.charAt(i) - 'a']++;
        for (int i = 0; i < t.length(); i++) counts[t.charAt(i) - 'a']--;
        for (int v : counts) if (v != 0) return false;
        return true;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(solve(f[0], f[1]) ? "true" : "false").append('\n');
        }
        System.out.print(out);
    }
}
