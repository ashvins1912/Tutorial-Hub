import java.io.*;

public class Optimal {
    static int solve(String s, int k) {
        int[] counts = new int[26];
        int left = 0, most = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            most = Math.max(most, ++counts[s.charAt(right) - 'a']);
            while ((right - left + 1) - most > k) {
                counts[s.charAt(left) - 'a']--;
                left++;
            }
            best = Math.max(best, right - left + 1);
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
